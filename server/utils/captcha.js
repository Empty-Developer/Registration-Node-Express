// generate captcha
const generateCaptcha = () => {
    const number1 = Math.floor(Math.random() * 10) + 1;
    const number2 = Math.floor(Math.random() * 10) + 1;

    return {
        question: `How much will be? ${number1} + ${number2}?`,
        answer: number1 + number2
    };
};

// set captcha in session
const setCaptcha = (req) => {
    const captcha = generateCaptcha();

    req.session.captchaAnswer = captcha.answer;

    return captcha.question;
};

// check captcha
const verifyCaptcha = (req, answer) => {
    const captchaAnswer = req.session.captchaAnswer;

    delete req.session.captchaAnswer;

    return captchaAnswer !== undefined && Number(answer) === captchaAnswer;
};

module.exports = { generateCaptcha, setCaptcha, verifyCaptcha };