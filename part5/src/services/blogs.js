import axios from "axios";
const baseUrl = "/api/blogs";

let token = null;

const setToken = (newToken) => {
	token = newToken ? `Bearer ${newToken}` : null;
};

const getAll = () => {
	const req = axios.get(baseUrl);
	return req.then((res) => res.data);
};

const create = async (newObject) => {
	const config = {
		headers: { Authorization: token },
	};
	const response = await axios.post(baseUrl, newObject, config);
	return response.data;
};

const update = (id, newObject) => {
	const req = axios.put(`${baseUrl}/${id}`, newObject);
	return req.then((res) => res.data);
};

const erase = async (id) => {
	const config = {
		headers: { Authorization: token },
	};
	await axios.delete(`${baseUrl}/${id}`, config);
};

export default { getAll, create, update, setToken, erase };
