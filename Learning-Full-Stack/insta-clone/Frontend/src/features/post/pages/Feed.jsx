import "../styles/feed.scss";
import Post from "../components/Post";
import { usePost } from "../hooks/usePost";
import { useEffect } from "react";
import Sidebar from "../../shared/components/Sidebar.jsx";

const Feed = () => {
  const { loading, feed, getFeedHandler, likeHandler, unlikeHandler } =
    usePost();

  useEffect(() => {
    return () => {
      getFeedHandler();
    };
  }, []);

  if (loading || !feed) {
    return <h1>Loading...</h1>;
  }

  return (
    <main className="feed-page">
      <Sidebar />
      <div className="feed">
        <div className="posts">
          {feed.map((post) => {
            return (
              <Post
                user={post.user}
                post={post}
                like={likeHandler}
                unlike={unlikeHandler}
              />
            );
          })}
        </div>
      </div>
    </main>
  );
};

export default Feed;
