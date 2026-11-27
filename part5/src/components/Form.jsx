import { useState } from "react";
import { TextField, Button } from "@mui/material";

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
				<TextField label="title" value={title} onChange={handleTitle} id="blog-title" margin="dense" />
			</div>
			<div>
				<TextField label="author" value={author} onChange={handleAuthor} id="blog-author" margin="dense" />
			</div>
			<div>
				<TextField label="url" value={url} onChange={handleUrl} id="blog-url" margin="dense" />
			</div>
			<Button type="submit" variant="contained" style={{ marginTop: 10 }}>
				Create
			</Button>
		</form>
	);
};

export default Form;
