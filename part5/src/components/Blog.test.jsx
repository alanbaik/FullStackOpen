import { render, screen } from "@testing-library/react";
import Blog from "./Blog";
import userEvent from "@testing-library/user-event";

test("renders title and author, but not url or likes by default", () => {
	const blog = {
		title: "Testing",
		author: "Me",
		url: "wwww.world.com",
		likes: 5,
	};

	render(<Blog blog={blog} />);

	expect(screen.getByText("Testing Me")).toBeDefined();
	expect(screen.queryByText("wwww.world.com")).toBeNull();
	expect(screen.queryByText("likes", { exact: false })).toBeNull();
});

test("clicking the view button shows URL and number of likes", async () => {
	const blogUser = { username: "root", name: "Root User" };
	const blog = {
		title: "Testing",
		author: "Me",
		url: "wwww.world.com",
		likes: 5,
		user: blogUser,
	};

	render(<Blog blog={blog} user={blogUser} />);

	const user = userEvent.setup();
	const button = screen.getByText("View");
	await user.click(button);

	expect(screen.getByText("wwww.world.com")).toBeInTheDocument();
	expect(screen.queryByText("likes 5", { exact: false })).toBeInTheDocument();
});

test("clicking twice the like button calls the update event twice", async () => {
	const blogUser = { username: "root", name: "Root User" };
	const blog = {
		title: "Testing",
		author: "Me",
		url: "wwww.world.com",
		likes: 5,
		user: blogUser,
	};

	const mockHandler = vi.fn();

	render(<Blog blog={blog} user={blogUser} handleUpdate={mockHandler} />);

	const user = userEvent.setup();

    const view = screen.getByText("View");
	await user.click(view);

	const button = screen.getByText("like");
	await user.click(button);
	await user.click(button);

	expect(mockHandler.mock.calls).toHaveLength(2);

});
