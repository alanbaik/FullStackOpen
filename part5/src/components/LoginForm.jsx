import { TextField, Button } from "@mui/material";

const LoginForm = ({ username, password, handleUsernameChange, handlePasswordChange, handleSubmit }) => {
	return (
		<div>
			<h2>Log in to application</h2>
			<form onSubmit={handleSubmit}>
				<div>
					<TextField label="username" value={username} onChange={handleUsernameChange} margin="dense" />
				</div>
				<div>
					<TextField
						label="password"
						type="password"
						value={password}
						onChange={handlePasswordChange}
						margin="dense"
					/>
				</div>
				<Button type="submit" variant="contained" style={{ marginTop: 10 }}>
					login
				</Button>
			</form>
		</div>
	);
};

export default LoginForm;
