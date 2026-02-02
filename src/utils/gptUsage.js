let requestCount = 0;

exports.incrementRequest = () => {
  requestCount += 1;
  return requestCount;
};

exports.getRequestCount = () => {
  return requestCount;
};
