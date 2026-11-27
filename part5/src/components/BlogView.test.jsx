import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BlogView from "./BlogView";

const creator = { username: "root", name: "Root User" };
const otherUser = { username: "other", name: "Other User" };

const blog = {
	id: "1",
	title: "Testing",
	author: "Me",
	url: "www.world.com",
	likes: 5,
	user: creator,
};

test("unauthenticated users see the blog info and likes, but no buttons", () => {
	render(<BlogView blog={blog} user={null} />);

	expect(screen.getByText("Testing Me")).toBeInTheDocument();
	expect(screen.getByText("www.world.com")).toBeInTheDocument();
	expect(screen.getByText("5 likes")).toBeInTheDocument();
	expect(screen.queryByRole("button")).not.toBeInTheDocument();
});

test("a logged in user who is not the creator only sees the like button", () => {
	render(<BlogView blog={blog} user={otherUser} />);

	expect(screen.getByRole("button", { name: "like" })).toBeInTheDocument();
	expect(screen.queryByRole("button", { name: "remove" })).not.toBeInTheDocument();
});

test("the creator sees both the like and the remove buttons", () => {
	render(<BlogView blog={blog} user={creator} />);

	expect(screen.getByRole("button", { name: "like" })).toBeInTheDocument();
	expect(screen.getByRole("button", { name: "remove" })).toBeInTheDocument();
});

test("clicking like calls the update handler with one more like", async () => {
	const handleUpdate = vi.fn();
	render(<BlogView blog={blog} user={otherUser} handleUpdate={handleUpdate} />);

	const user = userEvent.setup();
	await user.click(screen.getByRole("button", { name: "like" }));

	expect(handleUpdate).toHaveBeenCalledTimes(1);
	expect(handleUpdate).toHaveBeenCalledWith("1", { ...blog, likes: 6 });
});
