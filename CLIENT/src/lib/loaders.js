import { data } from "react-router-dom";
import apiRequest from "./apiRequest";

// The home page's numbers and newest listings; the page shows without them
// while they load.
export const homePageLoader = () => ({
  summary: apiRequest("/posts/summary"),
  latest: apiRequest("/posts?limit=4"),
});

export const singlePageLoader = async ({ params }) => {
  try {
    const res = await apiRequest("/posts/" + params.id);
    return res.data;
  } catch (err) {
    // The API says 400 for an id that can't exist and 404 for one that
    // doesn't: either way, there's no such page.
    const status = err.response?.status;
    if (status === 400 || status === 404) {
      throw data("Listing not found", { status: 404 });
    }
    throw err;
  }
};

export const listPageLoader = async ({ request }) => {
  const { search } = new URL(request.url);
  const postPromise = apiRequest("/posts" + search);
  return {
    postResponse: postPromise,
  };
};

export const profilePageLoader = async () => {
  const postPromise = apiRequest("/users/profilePosts");
  const chatPromise = apiRequest("/chats");
  return {
    postResponse: postPromise,
    chatResponse: chatPromise,
  };
};
