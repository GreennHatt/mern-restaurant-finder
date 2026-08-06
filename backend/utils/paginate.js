// generic pagination helper so i'm not rewriting skip/limit math in every controller
const paginate = async (Model, filter = {}, options = {}) => {
  const { page = 1, limit = 10, sort = { createdAt: -1 }, populate } = options;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.max(1, Number(limit) || 10);
  const skip = (pageNum - 1) * limitNum;

  let query = Model.find(filter).skip(skip).limit(limitNum).sort(sort);
  if (populate) query = query.populate(populate);

  const [data, total] = await Promise.all([query, Model.countDocuments(filter)]);

  return {
    data,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum))
    }
  };
};

module.exports = paginate;
