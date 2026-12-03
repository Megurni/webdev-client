import axios from "axios";
const axiosWithCredentials = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER || "http://localhost:4000";
const USERS_API = `${HTTP_SERVER}/api/users`;
export const signin = async (credentials: { username: string; password: string }) => {
  const response = await axiosWithCredentials.post(
    `${USERS_API}/signin`,
    credentials,
  );
  return response.data;
};
export const signup = async (user: { username: string; password: string }) => {
  const response = await axiosWithCredentials.post(
    `${USERS_API}/signup`,
    user,
  );
  return response.data;
};
export const updateUser = async (user: { _id: string }) => {
  const response = await axiosWithCredentials.put(
    `${USERS_API}/${user._id}`,
    user,
  );
  return response.data;
};
export const profile = async () => {
  const response = await axiosWithCredentials.get(
    `${USERS_API}/profile`,
  );
  return response.data;
};
export const signout = async () => {
  const response = await axiosWithCredentials.post(
    `${USERS_API}/signout`,
  );
  return response.data;
};

export const findAllUsers = async (filters: {role?: string; name?: string} = {}) =>
  (await axiosWithCredentials.get(USERS_API, {params: filters})).data;
export const findUsersByRole = (role: string) => findAllUsers({role});
export const findUsersByPartialName = (name: string) => findAllUsers({name});
export const findUserById = async (id: string) => (await axiosWithCredentials.get(`${USERS_API}/${encodeURIComponent(id)}`)).data;
export const createUser = async (user: Record<string, unknown>) => (await axiosWithCredentials.post(USERS_API, user)).data;
export const deleteUser = async (id: string) => (await axiosWithCredentials.delete(`${USERS_API}/${encodeURIComponent(id)}`)).data;
