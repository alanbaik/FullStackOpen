import { useState } from "react";

const Form = ({ handleCreate }) => {
	const [title, setTitle] = useState("");
	const [author, setAuthor] = useState("");
	const [url, setUrl] = useState("");

	const handleTitle = (event) => setTitle(event.target.value);
	const handleAuthor = (event) => setAuthor(event.target.value);
	const handleUrl = (event) => setUrl(event.target.value);
	const addBlog = (event) => {
		event.preventDefault();
		handleCreate({ title, author, url });

		setTitle("");
		setAuthor("");
		setUrl("");
	};
	return (
		<form onSubmit={addBlog}>
			<div>
				Title: <input value={title} onChange={handleTitle} id="blog-title" />
			</div>
			<div>
				Author: <input value={author} onChange={handleAuthor} id="blog-author" />
			</div>
			<div>
				URL: <input value={url} onChange={handleUrl} id="blog-url" />
			</div>
			<div>
				<button type="submit">Create</button>
			</div>
		</form>
	);
};

export default Form;
