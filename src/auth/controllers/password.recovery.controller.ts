/*
import {Request, Response} from "express";
import {usersRepository} from "../../users/repositories/users.repository";
import {authService} from "../services/auth.service";
import {HttpStatus} from "../../core/types/http-statuses";

export const passwordRecoveryHandler = async (req: Request<{}, {}, { email: string }, {}>, res: Response) => {
    const user = await usersRepository.findUserWithEmailOrLogin(req.body.email)
    if (user) {
        await authService.recoveryCode(user._id, req.body.email)
    }
    res.sendStatus(HttpStatus.NoContent)
}*/
