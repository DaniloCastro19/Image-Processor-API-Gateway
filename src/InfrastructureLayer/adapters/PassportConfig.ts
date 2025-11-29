import bcrypt from "bcryptjs";
import type { PassportStatic } from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import type { IUserRepository } from "../../DomainLayer/interfaces/IUserRepository.js";
import type { UserEntity } from "../../DomainLayer/models/UserEntity.js";

export function configurePassport(userRepo: IUserRepository, passport: PassportStatic): void {
    passport.use(
        new LocalStrategy(
            {
                usernameField: "emailOrUsername",
                passwordField: "password",
                session: false,
            },
            async (emailOrUsername, password, done) => {
                try {
                    let user: UserEntity | null = await userRepo.findByEmail(emailOrUsername);
                    if (!user) {
                        user = await userRepo.findByUsername(emailOrUsername);
                    }

                    if (!user) {
                        return done(null, false, { message: "Invalid credentials" });
                    }

                    const isValid = await bcrypt.compare(password, user.password);
                    if (!isValid) {
                        return done(null, false, { message: "Invalid credentials" });
                    }

                    return done(null, user);
                } catch (error) {
                    return done(error as Error);
                }
            }
        )
    );
}
