import { useState } from "react";

const Blog = ({ blog, handleUpdate, handleDelete, user }) => {
	const blogStyle = {
		paddingTop: 10,
		paddingLeft: 2,
		border: "solid",
		borderWidth: 1,
		marginBottom: 5,
	};

	const [showDetails, setShowDetails] = useState(false);

	const handleLike = () => {
		const updatedBlog = {
			...blog,
			likes: blog.likes + 1,
		};
		handleUpdate(blog.id, updatedBlog);
	};

	return (
		<div style={blogStyle} data-testid="blog">
			<div>
				{blog.title} {blog.author}
				<button onClick={() => setShowDetails(!showDetails)}>{showDetails ? "Hide" : "View"}</button>
				{showDetails && (
					<div>
						<div>{blog.url}</div>
						<div>
							likes {blog.likes} <button onClick={handleLike}>like</button>
						</div>
						<div>{blog.user?.name}</div>
						{user && blog.user?.username === user.username && <button onClick={() => handleDelete(blog)}>remove</button>}
					</div>
				)}
			</div>
		</div>
	);
};

export default Blog;
