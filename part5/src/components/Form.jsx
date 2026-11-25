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
				<label>
					Title: <input value={title} onChange={handleTitle} id="blog-title" />
				</label>
			</div>
			<div>
				<label>
					Author: <input value={author} onChange={handleAuthor} id="blog-author" />
				</label>
			</div>
			<div>
				<label>
					URL: <input value={url} onChange={handleUrl} id="blog-url" />
				</label>
			</div>
			<div>
				<button type="submit">Create</button>
			</div>
		</form>
	);
};

export default Form;
