const authMiddleware = (req, res, next) => {
    // check if user is authenticated
    if (!req.session.userId) {
        return res.status(401).json({
            error: "No access!"
        });
    }

    next();
};

module.exports = authMiddleware;