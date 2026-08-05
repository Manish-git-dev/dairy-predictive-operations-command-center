import * as userService from "../services/userService.js";
import { sendCreated, sendSuccess } from "../utils/responseHelpers.js";

export const getUsers = async (req, res, next) => {
  try {
    const result = await userService.getUsers({
      ...req.query,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Users retrieved successfully",
      data: result.data,
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req, res, next) => {
  try {
    const user = await userService.getUserById({
      id: req.params.id,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "User retrieved successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const createUser = async (req, res, next) => {
  try {
    const user = await userService.createUser({
      ...req.body,
      organisationId: req.user.organisationId,
      createdBy: req.user.id,
    });

    return sendCreated(res, user, "User created successfully");
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const user = await userService.updateUser({
      id: req.params.id,
      organisationId: req.user.organisationId,
      changes: req.body,
      updatedBy: req.user.id,
    });

    return sendSuccess(res, {
      message: "User updated successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const activateUser = async (req, res, next) => {
  try {
    const user = await userService.changeUserStatus({
      id: req.params.id,
      status: "ACTIVE",
      organisationId: req.user.organisationId,
      changedBy: req.user.id,
    });

    return sendSuccess(res, {
      message: "User activated successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const deactivateUser = async (req, res, next) => {
  try {
    const user = await userService.changeUserStatus({
      id: req.params.id,
      status: "INACTIVE",
      organisationId: req.user.organisationId,
      changedBy: req.user.id,
    });

    return sendSuccess(res, {
      message: "User deactivated successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const getRoles = async (req, res, next) => {
  try {
    const roles = await userService.getRoles(req.user.organisationId);

    return sendSuccess(res, {
      message: "Roles retrieved successfully",
      data: roles,
    });
  } catch (error) {
    next(error);
  }
};

export const getAccessHistory = async (req, res, next) => {
  try {
    const history = await userService.getAccessHistory({
      userId: req.params.id,
      organisationId: req.user.organisationId,
    });

    return sendSuccess(res, {
      message: "Access history retrieved successfully",
      data: history,
    });
  } catch (error) {
    next(error);
  }
};
