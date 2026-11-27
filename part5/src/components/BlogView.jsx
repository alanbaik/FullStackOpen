import { Card, CardContent, CardActions, Typography, Button, Link, Stack } from "@mui/material";

const BlogView = ({ blog, user, handleUpdate, handleDelete }) => {
	if (!blog) return null;

	const handleLike = () => {
		handleUpdate(blog.id, { ...blog, likes: blog.likes + 1 });
	};

	const isCreator = user && blog.user?.username === user.username;

	return (
		<Card variant="outlined" sx={{ mt: 2 }}>
			<CardContent>
				<Typography variant="h4" component="h2">
					{blog.title}
				</Typography>
                <Typography variant="p" component="p" gutterBottom>
					by {blog.author}
				</Typography>
				<Link href={blog.url} target="_blank" rel="noreferrer">
					{blog.url}
				</Link>
				<Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 2 }}>
					<Typography>{blog.likes} likes</Typography>
					{user && (
						<Button variant="outlined" size="small" onClick={handleLike}>
							like
						</Button>
					)}
				</Stack>
				<Typography color="text.secondary" sx={{ mt: 1 }}>
					added by {blog.user?.name}
				</Typography>
			</CardContent>
			{isCreator && (
				<CardActions>
					<Button color="error" onClick={() => handleDelete(blog)}>
						remove
					</Button>
				</CardActions>
			)}
		</Card>
	);
};

export default BlogView;
