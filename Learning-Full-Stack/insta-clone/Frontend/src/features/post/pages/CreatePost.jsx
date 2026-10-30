import "../styles/createpost.scss";
import { PlusSquare } from "lucide-react";
import { useState, useRef } from "react";
import { usePost } from "../hooks/usePost";
import { useNavigate } from "react-router";

const CreatePost = () => {
  const [caption, setCaption] = useState("");

  const postImgInputRef = useRef(null);

  const { loading, createPostHandler } = usePost();
  const navigate = useNavigate();

  if (loading) {
    return (
      <main>
        <h1>Creating Post...</h1>
      </main>
    );
  }

  async function submitHandler(e) {
    e.preventDefault();

    const file = postImgInputRef.current.files[0];

    await createPostHandler(file, caption);
    navigate("/");
  }

  return (
    <main className="create-post ">
      <div className="form-container">
        <h1>Create a new post</h1>
        <form onSubmit={submitHandler}>
          <label className="postImg-label" htmlFor="postImg">
            <PlusSquare size={24} />
            Select image
          </label>

          <input
            hidden
            ref={postImgInputRef}
            type="file"
            name="postImage"
            id="postImg"
          />
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            type="text"
            name="caption"
            id="caption"
            placeholder="Write about the post..."
          />
          <button className="button primary-button">Create</button>
        </form>
      </div>
    </main>
  );
};

export default CreatePost;
