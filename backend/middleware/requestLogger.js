
const requestLogger = (req, res, next) => {
  const startTime = Date.now();

  console.log(
    `[REQUEST] ${req.method} ${req.originalUrl} - ${new Date().toISOString()}`
  );

  res.on("finish", () => {
    const duration = Date.now() - startTime;

    console.log(
      `[RESPONSE] ${req.method} ${req.originalUrl} - ${res.statusCode} - ${duration}ms`
    );
  });

  next();
};

module.exports = requestLogger;
