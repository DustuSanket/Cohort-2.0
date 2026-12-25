import express from "express";
import morgan from "morgan";
import fs from "fs";
import path from "path";

const WORKING_DIR = "/workspace";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.get("/", (req, res) => {
  res.status(200).json({ message: "Hello from agent", status: "ok" });
});

/*
 * @route GET /list-files
 * @desc List all files in the working directory and its subdirectories and returns them as a JSON object with the file paths relative to the working directory. exclude directories from the list like node_modules, .git, dis and any hidden directories. also dont mention the starting /workspace in the file paths. the response should be a JSON object with a "files" key containing an array of file paths.
 * -eg,{"files":"file1.txt","subdir/file2.txt"}
 */
app.get("/list-files", async (req, res) => {
  const listFiles = async (dir) => {
    let results = [];
    const list = await fs.promises.readdir(dir, { withFileTypes: true });
    for (const item of list) {
      const itemPath = path.join(dir, item.name);
      if (item.isDirectory()) {
        // Skip excluded directories
        if (
          item.name === "node_modules" ||
          item.name === ".git" ||
          item.name === "dist" ||
          item.name.startsWith(".")
        ) {
          continue;
        }
        results = results.concat(await listFiles(itemPath));
      } else {
        results.push(itemPath);
      }
    }
    return results;
  };

  const files = await listFiles(WORKING_DIR);
  res.status(200).json({ message: "Files in working directory:", files });
});

/*
 * @route GET /read-file
 * @desc Read the contents of all files requested in query parameters from the working directory and returns them as a JSON object
 */
app.get("/read-file", async (req, res) => {
  const { files } = req.query;

  if (!files) {
    return res.status(400).json({ message: "No files specified" });
  }

  const fileList = files.split(",");

  const results = await Promise.all(
    fileList.map(async (file) => {
      const filePath = path.join(WORKING_DIR, file);
      try {
        const content = await fs.promises.readFile(filePath, "utf-8");
        return {
          [filePath]: content,
        };
      } catch (err) {
        return {
          [filePath]: `Error reading file: ${err.message}`,
        };
      }
    }),
  );
  res.status(200).json({ message: "File contents retrieved", results });
});

/**
 * @route   PATCH /update-file
 * @desc    Update the contents of files specified in the request body. the request body should have a container property "updates" with a JSON Array of objects, each object should have a "file" key specifying the file path (relative to the working directory) and a "content" key specifying the new content for the file.
 */

app.patch("/update-file", async (req, res) => {
  const { updates } = req.body;

  if (!updates || !Array.isArray(updates)) {
    return res
      .status(400)
      .json({ message: "Invalid request body. 'updates' must be an array." });
  }
  const results = await Promise.all(
    updates.map(async (update) => {
      const { file, content } = update;
      const filePath = path.join(WORKING_DIR, file);
      try {
        await fs.promises.writeFile(filePath, content, "utf-8");
        return {
          [filePath]: "File updated successfully",
        };
      } catch (err) {
        return {
          [filePath]: `Error updating file: ${err.message}`,
        };
      }
    }),
  );
  res.status(200).json({ message: "Files updated", results });
});

/**
 * @route   POST /create-file
 * @desc    Create a new files with the specified content. The request body should have a "files" with a json array of objects, each object should have a "file" key specifying the file path (relative to the working directory) and a "content" key specifying the content for the new file. can even create files in subdirectories, if the subdirectory does not exist, it will be created.
 */
app.post("/create-file", async (req, res) => {
  const { files } = req.body;

  if (!files || !Array.isArray(files)) {
    return res
      .status(400)
      .json({ message: "Invalid request body. 'files' must be an array." });
  }

  const results = await Promise.all(
    files.map(async (file) => {
      const { file: filePath, content } = file;
      const fullFilePath = path.join(WORKING_DIR, filePath);
      try {
        // Ensure the directory exists
        await fs.promises.mkdir(path.dirname(fullFilePath), {
          recursive: true,
        });
        await fs.promises.writeFile(fullFilePath, content, "utf-8");
        return {
          [fullFilePath]: "File created successfully",
        };
      } catch (err) {
        return {
          [fullFilePath]: `Error creating file: ${err.message}`,
        };
      }
    }),
  );
  res.status(201).json({ message: "Files created", results });
});

export default app;
