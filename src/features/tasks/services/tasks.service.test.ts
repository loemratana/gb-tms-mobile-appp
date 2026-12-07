import { api } from "@/shared/api";

import { searchAllTasks } from "./tasks.service";

jest.mock("@/shared/api", () => ({ api: { get: jest.fn() } }));

const mockGet = api.get as jest.Mock;

function pageResponse(page: number, totalPages: number, ids: string[]) {
  return {
    data: {
      data: {
        content: ids.map((id) => ({ id })),
        page,
        size: 2,
        totalElements: totalPages * 2,
        totalPages,
        first: page === 0,
        last: page === totalPages - 1,
        empty: ids.length === 0,
      },
    },
  };
}

describe("searchAllTasks", () => {
  beforeEach(() => mockGet.mockReset());

  it("keeps fetching until the last page and merges the rows", async () => {
    mockGet
      .mockResolvedValueOnce(pageResponse(0, 3, ["a", "b"]))
      .mockResolvedValueOnce(pageResponse(1, 3, ["c", "d"]))
      .mockResolvedValueOnce(pageResponse(2, 3, ["e"]));

    const result = await searchAllTasks({ size: 2, sort: "dueDate,asc" });

    expect(result.content.map((task) => task.id)).toEqual(["a", "b", "c", "d", "e"]);
    expect(result.last).toBe(true);
    expect(mockGet).toHaveBeenCalledTimes(3);
    expect(mockGet).toHaveBeenLastCalledWith("/tasks", { params: { size: 2, sort: "dueDate,asc", page: 2 } });
  });

  it("makes one request when everything fits on the first page", async () => {
    mockGet.mockResolvedValueOnce(pageResponse(0, 1, ["a"]));

    const result = await searchAllTasks({ size: 200 });

    expect(result.content).toHaveLength(1);
    expect(mockGet).toHaveBeenCalledTimes(1);
  });
});
