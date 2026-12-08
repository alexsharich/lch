/*
import {Request, Response} from "express";
import {HttpStatus} from "../../core/types/http-statuses";
import {authService} from "../services/auth.service";

export const newPasswordHandler = async (req: Request<{}, {}, {
    newPassword: string,
    recoveryCode: string
}>, res: Response) => {
    const result = await authService.newPassword(req.body.newPassword, req.body.recoveryCode)
    if (!result) {
        res.status(HttpStatus.BadRequest).send({
            errorsMessages:
                [{
                    message: "Recovery code incorrect", field: "recoveryCode",
                },],
        })
        return
    }
    res.sendStatus(HttpStatus.NoContent)
}*/
