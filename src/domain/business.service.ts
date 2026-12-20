import {emailAdapter} from "../auth/adapters/email.adapter";

export class BusinessService {
    async sendEmail(email: string, subject: string, message: string, html: string) {
        await emailAdapter.sendEmail(email, subject, message, html)
    }
}