const { test, expect, beforeEach, describe } = require("@playwright/test");
const { login, createBlog } = require("./helper");

describe("Blog app", () => {
	beforeEach(async ({ page, request }) => {
		await request.post("/api/testing/reset");
		await request.post("/api/users", {
			data: {
				name: "Matti Luukkainen",
				username: "mluukkai",
				password: "salainen",
			},
		});

		await page.goto("/");
	});

	test("Login form is shown", async ({ page }) => {
		const locator = page.getByText("Log in to application");
		await expect(locator).toBeVisible();
	});

	describe("Login", () => {
		test("succeeds with correct credentials", async ({ page }) => {
			await login(page, "mluukkai", "salainen");
			await expect(page.getByText("Matti Luukkainen is logged in")).toBeVisible();
		});

		test("fails with wrong credentials", async ({ page }) => {
			await login(page, "mluukkai", "wrong");

			const errorDiv = page.locator(".error");
			await expect(errorDiv).toContainText("wrong username or password");
			await expect(errorDiv).toHaveCSS("border-style", "solid");
			await expect(errorDiv).toHaveCSS("color", "rgb(255, 0, 0)");

			await expect(page.getByText("Matti Luukkainen is logged in")).not.toBeVisible();
		});
	});

	describe("When logged in", () => {
		beforeEach(async ({ page }) => {
			await login(page, "mluukkai", "salainen");
		});

		test("a new blog can be created", async ({ page }) => {
			await createBlog(page, "mockingbird", "susan", "hungergames.com");
			await expect(page.getByText("mockingbird susan")).toBeVisible();
		});

		describe("a new blog can be edited or deleted", () => {
			beforeEach(async ({ page }) => {
				await createBlog(page, "first blog", "test", "testing.com");
				await createBlog(page, "second blog", "test", "testing.com");
			});

			test("update likes", async ({ page }) => {
				const secondBlogText = page.getByText("second blog test");
				const secondBlogElement = secondBlogText.locator("..");

				await secondBlogElement.getByRole("button", { name: "View" }).click();
				await secondBlogElement.getByRole("button", { name: "like" }).click();

				await expect(secondBlogElement.getByText("likes 1")).toBeVisible();
			});

			test("delete blog", async ({ page }) => {
				const secondBlogText = page.getByText("second blog test");
				const secondBlogElement = secondBlogText.locator("..");

				await secondBlogElement.getByRole("button", { name: "View" }).click();

				page.once("dialog", (dialog) => dialog.accept());
				await secondBlogElement.getByRole("button", { name: "remove" }).click();

				await expect(page.getByText("first blog test")).toBeVisible();
				await expect(page.getByText("second blog test")).not.toBeVisible();
			});

			test("only the creator can see the remove button", async ({ page, request }) => {
				const ownBlog = page.getByText("second blog test").locator("..");
				await ownBlog.getByRole("button", { name: "View" }).click();
				await expect(ownBlog.getByRole("button", { name: "remove" })).toBeVisible();

				await request.post("/api/users", {
					data: { name: "Other User", username: "other", password: "secret" },
				});
				await page.getByRole("button", { name: "logout" }).click();
				await login(page, "other", "secret");

				const sameBlog = page.getByText("second blog test").locator("..");
				await sameBlog.getByRole("button", { name: "View" }).click();

				await expect(sameBlog.getByRole("button", { name: "remove" })).not.toBeVisible();
			});

			test("blog list is sorted by likes in descending order", async ({ page }) => {
				const firstBlogElement = page.getByText("first blog test").locator("..");
				await firstBlogElement.getByRole("button", { name: "View" }).click();
				await firstBlogElement.getByRole("button", { name: "like" }).click();

				await expect(firstBlogElement.getByText("likes 1")).toBeVisible();

				const secondBlogElement = page.getByText("second blog test").locator("..");
				await secondBlogElement.getByRole("button", { name: "View" }).click();
				await secondBlogElement.getByRole("button", { name: "like" }).click();

				await expect(secondBlogElement.getByText("likes 1")).toBeVisible();

				await secondBlogElement.getByRole("button", { name: "like" }).click();
				await expect(secondBlogElement.getByText("likes 2")).toBeVisible();

				const blogs = page.getByTestId("blog");
				await expect(blogs).toHaveCount(2);
				await expect(blogs).toContainText(["second blog test", "first blog test"]);
			});
		});
	});
});
