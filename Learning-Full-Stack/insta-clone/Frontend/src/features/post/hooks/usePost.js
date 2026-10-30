import { useContext, useEffect } from "react";
import { PostContext } from "./../post.context";
import {
  getFeed,
  createPost,
  likePost,
  unlikePost,
} from "../services/post.api";

export const usePost = () => {
  const context = useContext(PostContext);

  const { loading, setLoading, post, setPost, feed, setFeed } = context;

  const getFeedHandler = async () => {
    setLoading(true);

    try {
      const data = await getFeed();
      setFeed(data.posts);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const createPostHandler = async (image, caption) => {
    setLoading(true);

    try {
      const data = await createPost(image, caption);
      setFeed([data.post, ...feed]);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const likeHandler = async (post) => {
    try {
      const data = await likePost(post);
      await getFeedHandler();
    } catch (err) {
      console.log(err);
    }
  };

  const unlikeHandler = async (post) => {
    try {
      const data = await unlikePost(post);
      await getFeedHandler();
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    getFeedHandler();
  }, []);

  return {
    loading,
    feed,
    post,
    getFeedHandler,
    createPostHandler,
    likeHandler,
    unlikeHandler,
  };
};
