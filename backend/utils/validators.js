const Joi = require('joi');

const validateRegistration = (data) => {
    const schema = Joi.object({
        name: Joi.string().min(20).max(60).required(),
        email: Joi.string().email().required(),
        address: Joi.string().max(400).required(),
        password: Joi.string().min(8).max(16)
            .pattern(/^(?=.*[A-Z])(?=.*[!@#$%^&*])/)
            .required()
            .messages({
                'string.pattern.base': 'Password must have at least one uppercase letter and one special character'
            }),
        // FIX: Explicitly allow the exact ENUM strings from your schema.sql
        role: Joi.string().valid('admin', 'user', 'owner').optional()
    });
    return schema.validate(data);
};

const validateLogin = (data) => {
    const schema = Joi.object({
        email: Joi.string().email().required(),
        password: Joi.string().required()
    });
    return schema.validate(data);
};

const validateStore = (data) => {
    const schema = Joi.object({
        name: Joi.string().min(3).max(100).required(),
        email: Joi.string().email().required(),
        address: Joi.string().max(400).required(),
        owner_id: Joi.number().integer().optional()
    });
    return schema.validate(data);
};

const validateRating = (data) => {
    const schema = Joi.object({
        rating: Joi.number().integer().min(1).max(5).required()
    });

    return schema.validate(data);
};

const validatePassword = (data) => {
    const schema = Joi.object({
        currentPassword: Joi.string().required(),
        newPassword: Joi.string().min(8).max(16)
            .pattern(/^(?=.*[A-Z])(?=.*[!@#$%^&*])/)
            .required()
            .messages({
                'string.pattern.base': 'Password must have at least one uppercase letter and one special character'
            })
    });
    return schema.validate(data);
};

module.exports = {
    validateRegistration,
    validateLogin,
    validateStore,
    validateRating,
    validatePassword,
};