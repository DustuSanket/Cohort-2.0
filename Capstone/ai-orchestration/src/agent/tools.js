import axios from "axios";
import { tool } from "langchain";
import * as z from "zod";

export const listFiles = tool(
  async ({}, config) => {
    const writer = config.writer;

    writer(`Listing files in project: ${config.context.projectId}`);

    const response = await axios.get(
      `http://sandbox-service-${config.context.projectId}:3000/list-files`,
    );

    writer(`Files listed successfully, files found ${response.data.files}`);

    return JSON.stringify(response.data.files);
  },
  {
    name: "list-files",
    description:
      "List all the files in the project directory. This is useful for understanding the project structure and identifying relevant files for further analysis.",
    schema: z.object({}),
  },
);

export const readFiles = tool(
  async ({ files = [] }, config) => {
    const writer = config.writer;

    writer(`Reading files: ${files.join(", ")}`);

    const response = await axios.get(
      `http://sandbox-service-${config.context.projectId}:3000/read-file?files=` +
        files.join(","),
    );

    writer(`Files read successfully: ${files.join(", ")}`);
    return JSON.stringify(response.data);
  },
  {
    name: "read-file",
    description:
      "Read the contents of specified files in the project directory. This is useful for analyzing the code and understanding its functionality that are relevant to task at hand.",
    schema: z.object({
      files: z
        .array(z.string())
        .describe(
          "The list of files absolute paths to read. These should be obtained from the list-files tool or created later.",
        ),
    }),
  },
);

export const updateFiles = tool(
  async ({ files }, config) => {
    const writer = config.writer;
    writer(`Updating files: ${files.map((f) => f.file).join(", ")}`);

    const response = await axios.patch(
      `http://sandbox-service-${config.context.projectId}:3000/update-file`,
      {
        updates: files,
      },
    );

    writer(
      `Files updated successfully: ${files.map((f) => f.file).join(", ")}`,
    );
    return JSON.stringify(response.data.results);
  },
  {
    name: "update-file",
    description:
      "Update the contents of specified files in the project directory. This is useful for modifying the code based on analysis or implementing new features that are relevant to the task at hand. This tool can also be used to create new files by specifying a new file path and content.",
    schema: z.object({
      files: z
        .array(
          z.object({
            file: z
              .string()
              .describe("The absolute path of the file to update."),
            content: z.string().describe("The new content for the file."),
          }),
        )
        .describe(
          "The list of files to update with their new content. Each object should contain the absolute path of the file and the new content to be written to that file.",
        ),
    }),
  },
);
