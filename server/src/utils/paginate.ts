type PaginationQuery = {
  page?: unknown;
  limit?: unknown;
};

export function paginate(query: PaginationQuery) {
  const requestedPage = Number(query.page);
  const requestedLimit = Number(query.limit);

  const page =
    Number.isInteger(requestedPage) && requestedPage > 0
      ? requestedPage
      : 1;

  const limit =
    Number.isInteger(requestedLimit) && requestedLimit > 0
      ? Math.min(requestedLimit, 50)
      : 20;

  const offset = (page - 1) * limit;

  return {
    page,
    limit,
    offset,
  };
}

export function pageMeta(
  page: number,
  limit: number,
  total: number
) {
  return {
    page,
    limit,
    total,
  };
}
