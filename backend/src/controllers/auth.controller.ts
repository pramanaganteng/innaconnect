import { Request, Response } from "express";
import { login } from "../services/auth.service";
import prisma from "../prisma/prisma";
import { AuthRequest } from "../middleware/auth.middleware";

export async function loginController(req: Request, res: Response) {
  try {
    const { email, password } = req.body;

    const result = await login(email, password);

    return res.status(200).json({
      success: true,
      message: "Login berhasil",
      data: result,
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: error instanceof Error ? error.message : "Login gagal",
    });
  }
}

export async function profileController(req: AuthRequest, res: Response) {
  const user = await prisma.user.findUnique({
    where: {
      id: req.user?.userId,
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      profilePicture: true,
      role: true,
    },
  });

  res.json(user);
}
