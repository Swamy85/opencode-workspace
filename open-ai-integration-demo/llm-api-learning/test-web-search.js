
import "dotenv/config";
import { webSearch } from "./src/services/webSearchService.js";

const testSearch = async () => {
  try {
    const result = await webSearch(
      "Latest developments in artificial intelligence 2026"
    );

    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error(error.message);
  }
};

testSearch();
