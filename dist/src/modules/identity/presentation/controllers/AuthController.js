export default class AuthController {
    identityUseCases;
    constructor(identityUseCases) {
        this.identityUseCases = identityUseCases;
    }
    loginHandler = async (req, res) => {
        const result = await this.identityUseCases.login.execute(req.body);
        res.status(200).json({ success: true, data: result });
    };
}
//# sourceMappingURL=AuthController.js.map