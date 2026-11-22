import { useState, useEffect, useRef } from "react";
import Blog from "./components/Blog";
import Form from "./components/Form";
import Notification from "./components/Notification";
import Togglable from "./components/Togglable";
import blogService from "./services/blogs";
import loginService from "./services/login";

const App = () => {
	const [blogs, setBlogs] = useState([]);
	const [username, setUsername] = useState("");
	const [password, setPassword] = useState("");
	const [user, setUser] = useState(() => {
		const loggedUserJSON = window.localStorage.getItem("loggedNoteappUser");
		return loggedUserJSON ? JSON.parse(loggedUserJSON) : null;
	});

	const [notifMessage, setNotifMessage] = useState(null);
	const [notifType, setNotifType] = useState(true);

	const blogFormRef = useRef();

	useEffect(() => {
		blogService.getAll().then((blogs) => setBlogs(blogs));
	}, []);
	useEffect(() => {
		blogService.setToken(user ? user.token : null);
	}, [user]);

	const notify = (message, isSuccess) => {
		setNotifMessage(message);
		setNotifType(isSuccess);
		setTimeout(() => setNotifMessage(null), 5000);
	};

	const handleLogin = async (event) => {
		event.preventDefault();
		try {
			const user = await loginService.login({ username, password });
			window.localStorage.setItem("loggedNoteappUser", JSON.stringify(user));
			blogService.setToken(user.token);
			setUser(user);
			setUsername("");
			setPassword("");
			notify("Successful Login", true);
			setTimeout(() => {
				notify(null);
			}, 5000);
		} catch {
			notify("wrong username or password", false);
			setTimeout(() => {
				notify(null);
			}, 5000);
		}
	};

	const handleLogout = () => {
		window.localStorage.removeItem("loggedNoteappUser");
		setUser(null);
	};

	const handleError = (error, fallbackMessage) => {
		if (error.response?.status === 401) {
			handleLogout();
			notify("Your session has expired, please log in again", false);
		} else {
			notify(error.response?.data?.error ?? fallbackMessage, false);
		}
	};

	const handleCreate = async (newBlog) => {
		try {
			await blogService.create({
				title: newBlog.title,
				author: newBlog.author,
				url: newBlog.url,
			});
			setBlogs(await blogService.getAll());

			notify(`A new blog ${newBlog.title} by ${newBlog.author} added`, true);
			setTimeout(() => {
				notify(null);
			}, 5000);

			blogFormRef.current.toggleVisibility();
		} catch (error) {
			handleError(error, "could not create the blog");
		}
	};

	const handleUpdate = async (id, updatedBlog) => {
		try {
			await blogService.update(id, updatedBlog);
			setBlogs(await blogService.getAll());
		} catch (error) {
			handleError(error, "could not update the blog");
		}
	};

	const handleDelete = async (blog) => {
		if (!window.confirm(`Remove blog ${blog.title} by ${blog.author}?`)) return;
		try {
			await blogService.erase(blog.id);
			setBlogs(await blogService.getAll());
			notify("blog deleted", true);
			setTimeout(() => {
				notify(null);
			}, 5000);
		} catch (error) {
			handleError(error, "could not remove the blog");
		}
	};

	if (user === null) {
		return (
			<>
				<h2>Log in to application</h2>
				<Notification message={notifMessage} type={notifType} />
				<form onSubmit={handleLogin}>
					<div>
						<label>
							username
							<input type="text" value={username} onChange={({ target }) => setUsername(target.value)} />
						</label>
					</div>
					<div>
						<label>
							password
							<input
								type="password"
								value={password}
								onChange={({ target }) => setPassword(target.value)}
							/>
						</label>
					</div>
					<button type="submit">login</button>
				</form>
			</>
		);
	}

	const sortedBlogs = [...blogs].sort((a, b) => b.likes - a.likes);

	return (
		<div>
			<h2>blogs</h2>
			<Notification message={notifMessage} type={notifType} />
			<div>
				{user.name} is logged in
				<button onClick={handleLogout}>logout</button>
			</div>
			<br></br>
			<Togglable buttonLabel={"create new blog"} ref={blogFormRef}>
				<h2>Create new</h2>
				<Form handleCreate={handleCreate} />
			</Togglable>
			{sortedBlogs.map((blog) => (
				<Blog key={blog.id} blog={blog} user={user} handleUpdate={handleUpdate} handleDelete={() => handleDelete(blog)} />
			))}
		</div>
	);
};

export default App;
