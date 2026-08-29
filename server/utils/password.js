const crypto = require('crypto');

// hash password
const hashPassword = (password) => {
    return new Promise((resolve, reject) => {
        const salt = crypto.randomBytes(16).toString('hex');

        crypto.pbkdf2(
            password,
            salt,
            100000,
            64,
            'sha512',
            (error, derivedKey) => {
                if (error) {
                    reject(error);
                }

                resolve(`${salt}:${derivedKey.toString('hex')}`);
            }
        );
    });
};

// verify password
const verifyPassword = (password, storedPassword) => {
    return new Promise((resolve, reject) => {
        const [salt, storedHash] = storedPassword.split(':');

        crypto.pbkdf2(
            password,
            salt,
            100000,
            64,
            'sha512',
            (error, derivedKey) => {
                if (error) {
                    reject(error);
                }

                const hash = derivedKey.toString('hex');

                resolve(
                    crypto.timingSafeEqual(
                        Buffer.from(hash, 'hex'),
                        Buffer.from(storedHash, 'hex')
                    )
                );
            }
        );
    });
};

module.exports = { hashPassword, verifyPassword };