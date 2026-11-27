import { useState, useEffect } from "react";
import { Routes, Route, Link, Navigate, useNavigate, useMatch } from "react-router-dom";
import BlogView from "./components/BlogView";
import Form from "./components/Form";
import LoginForm from "./components/LoginForm";
import Notification from "./components/Notification";
import blogService from "./services/blogs";
import loginService from "./services/login";
import { AppBar, Toolbar, Button, Typography, Container, Paper } from "@mui/material";

const App = () => {
	const navigate = useNavigate();
	const match = useMatch("/blogs/:id");
	const [blogs, setBlogs] = useState([]);
	const [username, setUsername] = useState("");
	const [password, setPassword] = useState("");
	const [user, setUser] = useState(() => {
		const loggedUserJSON = window.localStorage.getItem("loggedNoteappUser");
		return loggedUserJSON ? JSON.parse(loggedUserJSON) : null;
	});

	const [notifMessage, setNotifMessage] = useState(null);
	const [notifType, setNotifType] = useState("success");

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
			notify("Successful Login", "success");
			setTimeout(() => {
				notify(null);
			}, 5000);
			navigate("/");
		} catch {
			notify("wrong username or password", "error");
			setTimeout(() => {
				notify(null);
			}, 5000);
		}
	};

	const handleLogout = () => {
		window.localStorage.removeItem("loggedNoteappUser");
		setUser(null);
		navigate("/");
	};

	const handleError = (error, fallbackMessage) => {
		if (error.response?.status === 401) {
			handleLogout();
			notify("Your session has expired, please log in again", "error");
		} else {
			notify(error.response?.data?.error ?? fallbackMessage, "error");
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

			notify(`A new blog ${newBlog.title} by ${newBlog.author} added`, "success");
			setTimeout(() => {
				notify(null);
			}, 5000);

			navigate("/");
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
			notify("blog deleted", "success");
			setTimeout(() => {
				notify(null);
			}, 5000);
			navigate("/");
		} catch (error) {
			handleError(error, "could not remove the blog");
		}
	};

	const sortedBlogs = [...blogs].sort((a, b) => b.likes - a.likes);
	const selectedBlog = match ? blogs.find((blog) => blog.id === match.params.id) : null;

	const navButtonStyle = { "&:hover": { bgcolor: "rgba(255,255,255,0.3)" } };

	return (
		<Container>
			<AppBar component="nav">
				<Toolbar>
					<Typography variant="h6" component="div" sx={{ flexGrow: 1, display: { xs: "none", sm: "block" } }}>
						Blog
					</Typography>
					<Button color="inherit" component={Link} to="/" sx={navButtonStyle}>
						blogs
					</Button>
					{user && (
						<Button color="inherit" component={Link} to="/create" sx={navButtonStyle}>
							new blog
						</Button>
					)}
					{user ? (
						<>
							<Typography component="span" sx={{ mx: 2 }}>
								{user.name} is logged in
							</Typography>
							<Button color="inherit" onClick={handleLogout} sx={navButtonStyle}>
								logout
							</Button>
						</>
					) : (
						<Button color="inherit" component={Link} to="/login" sx={navButtonStyle}>
							login
						</Button>
					)}
				</Toolbar>
			</AppBar>
			<Toolbar />

			<Notification message={notifMessage} type={notifType} />

			<Routes>
				<Route
					path="/login"
					element={
						user ? (
							<Navigate replace to="/" />
						) : (
							<LoginForm
								username={username}
								password={password}
								handleUsernameChange={({ target }) => setUsername(target.value)}
								handlePasswordChange={({ target }) => setPassword(target.value)}
								handleSubmit={handleLogin}
							/>
						)
					}
				/>
				<Route
					path="/create"
					element={
						user ? (
							<div>
								<h2>Create new</h2>
								<Form handleCreate={handleCreate} />
							</div>
						) : (
							<Navigate replace to="/login" />
						)
					}
				/>
				<Route
					path="/blogs/:id"
					element={
						<BlogView
							blog={selectedBlog}
							user={user}
							handleUpdate={handleUpdate}
							handleDelete={handleDelete}
						/>
					}
				/>
				<Route
					path="/"
					element={
						<div>
							<h2>blogs</h2>
							{sortedBlogs.map((blog) => (
								<Paper key={blog.id} variant="outlined" sx={{ p: 1.5, mb: 1 }} data-testid="blog">
									<Link to={`/blogs/${blog.id}`}>
										{blog.title} {blog.author}
									</Link>
								</Paper>
							))}
						</div>
					}
				/>
			</Routes>
		</Container>
	);
};

export default App;
