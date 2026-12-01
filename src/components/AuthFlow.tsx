import { useState, type FormEvent } from "react"
import { Button } from "@ui-sdk/react/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@ui-sdk/react/field"
import { Input } from "@ui-sdk/react/input"
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@ui-sdk/react/password-input"
import { Eye, EyeOff, Mail } from "lucide-react"
import { HalftoneArtwork } from "./HalftoneArtwork"

export type AuthScreen = "login" | "forgot" | "signup"

interface AuthFlowProps {
  initialScreen?: AuthScreen
  onAuthenticated: (user: { name: string; email: string }) => void
  onNotify: (title: string, description?: string) => void
}

function SigaaLogo() {
  return (
    <span className="sigaa-brand" aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path
          d="M15.5 7.5a3.5 3.5 0 0 0-5 0L8 10a3.5 3.5 0 0 0 5 5l1.2-1.2"
          stroke="#2d7a9c"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <path
          d="M8.5 16.5a3.5 3.5 0 0 0 5 0L16 14a3.5 3.5 0 0 0-5-5L9.8 10.2"
          stroke="#4ea1c4"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
      <span>SIGAA</span>
    </span>
  )
}

export function AuthFlow({
  initialScreen = "login",
  onAuthenticated,
  onNotify,
}: AuthFlowProps) {
  const [screen, setScreen] = useState<AuthScreen>(initialScreen)

  // Login state
  const [loginEmail, setLoginEmail] = useState("")
  const [loginPassword, setLoginPassword] = useState("")

  // Forgot state
  const [forgotEmail, setForgotEmail] = useState("")
  const [recoverySent, setRecoverySent] = useState(false)

  // Signup state
  const [signupName, setSignupName] = useState("")
  const [signupEmail, setSignupEmail] = useState("")
  const [signupPassword, setSignupPassword] = useState("")
  const [signupConfirm, setSignupConfirm] = useState("")
  const [signupError, setSignupError] = useState("")

  const handleLoginSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const email = loginEmail.trim() || "gradeplus-user@ufrn.edu.br"
    const name = email.split("@")[0] || "gradeplus-user"
    onNotify("Bem-vindo ao Grade Plus!", "Sua sessão foi iniciada.")
    onAuthenticated({ name, email })
  }

  const handleSigaaLogin = async () => {
    await new Promise((resolve) => setTimeout(resolve, 350))
    onNotify("Conectado via SIGAA", "Grades e histórico sincronizados (mock).")
    onAuthenticated({
      name: "gradeplus-user",
      email: "gradeplus-user@ufrn.edu.br",
    })
  }

  const handleForgotSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setRecoverySent(true)
    onNotify(
      "Link de recuperação enviado",
      forgotEmail.trim()
        ? `Verifique a caixa de entrada de ${forgotEmail.trim()}.`
        : "Verifique sua caixa de entrada e pasta de spam."
    )
  }

  const handleSignupSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (signupPassword && signupPassword.length < 8) {
      setSignupError("Use pelo menos 8 caracteres, com letras e números.")
      return
    }
    if (signupPassword !== signupConfirm) {
      setSignupError("As senhas não conferem.")
      return
    }
    setSignupError("")
    const name = signupName.trim() || "gradeplus-user"
    const email = signupEmail.trim() || "voce@exemplo.com"
    onNotify("Conta criada com sucesso!", "Comece a montar sua grade.")
    onAuthenticated({ name, email })
  }

  return (
    <div className="auth-layout">
      <section className="auth-panel" aria-label="Autenticação Grade Plus">
        <div className="auth-card">
          {screen === "login" && (
            <>
              <header className="auth-header">
                <h1>Bem vindo!</h1>
                <p>Entre na sua conta para continuar planejando seu semestre.</p>
              </header>

              <form className="auth-form" onSubmit={handleLoginSubmit}>
                <Field name="email" className="gp-field">
                  <FieldLabel className="gp-label">E-mail</FieldLabel>
                  <Input
                    type="email"
                    className="gp-input"
                    placeholder="voce@exemplo.com"
                    value={loginEmail}
                    onValueChange={setLoginEmail}
                  />
                </Field>

                <Field name="password" className="gp-field">
                  <FieldLabel className="gp-label">Senha</FieldLabel>
                  <PasswordInput
                    className="gp-password-wrap"
                    value={loginPassword}
                    onValueChange={setLoginPassword}
                  >
                    <PasswordInputControl
                      className="gp-input gp-password-control"
                      placeholder="Digite sua senha"
                    />
                    <PasswordInputToggle
                      className="gp-password-toggle"
                      aria-label="Mostrar ou ocultar senha"
                    >
                      {(state) =>
                        state.visible ? (
                          <EyeOff size={16} aria-hidden="true" />
                        ) : (
                          <Eye size={16} aria-hidden="true" />
                        )
                      }
                    </PasswordInputToggle>
                  </PasswordInput>
                </Field>

                <div className="auth-forgot-row">
                  <button
                    type="button"
                    className="gp-link-btn"
                    onClick={() => {
                      setRecoverySent(false)
                      setScreen("forgot")
                    }}
                  >
                    Esqueceu a senha?
                  </button>
                </div>

                <Button type="submit" className="gp-btn-primary">
                  Entrar
                </Button>
              </form>

              <p className="auth-switch-copy">
                Ainda não tem uma conta?{" "}
                <button
                  type="button"
                  className="gp-link-btn"
                  onClick={() => {
                    setSignupError("")
                    setScreen("signup")
                  }}
                >
                  Criar conta
                </button>
              </p>

              <div className="auth-divider" role="separator">
                <span>or</span>
              </div>

              <Button
                className="gp-btn-sigaa"
                aria-label="Entrar com SIGAA"
                pendingAnnouncement="Conectando com SIGAA"
                onClick={handleSigaaLogin}
              >
                <SigaaLogo />
              </Button>
            </>
          )}

          {screen === "forgot" && (
            <>
              <header className="auth-header">
                <h1>Esqueceu a senha?</h1>
                <p>
                  Tudo bem. Informe o e-mail da sua conta para receber um link de
                  redefinição de senha.
                </p>
              </header>

              <form className="auth-form" onSubmit={handleForgotSubmit}>
                <Field name="recovery-email" className="gp-field">
                  <FieldLabel className="gp-label">E-mail</FieldLabel>
                  <Input
                    type="email"
                    className="gp-input"
                    placeholder="voce@exemplo.com"
                    value={forgotEmail}
                    onValueChange={setForgotEmail}
                  />
                </Field>

                <Button type="submit" className="gp-btn-primary">
                  Enviar link de recuperação
                </Button>
              </form>

              <div
                className={`auth-info-box ${recoverySent ? "auth-info-box-sent" : ""}`}
                role="status"
              >
                <Mail size={16} className="auth-info-icon" aria-hidden="true" />
                <div className="auth-info-text">
                  <p>
                    Se houver uma conta com esse e-mail, você receberá o código
                    de recuperação.
                  </p>
                  <p>Confira também a pasta de spam.</p>
                </div>
              </div>

              <div className="auth-back-row">
                <button
                  type="button"
                  className="gp-link-btn"
                  onClick={() => setScreen("login")}
                >
                  Voltar para o login
                </button>
              </div>
            </>
          )}

          {screen === "signup" && (
            <>
              <header className="auth-header">
                <h1>Crie sua conta</h1>
                <p>
                  Comece a organizar seu próximo semestre. Preencha todos os
                  campos abaixo.
                </p>
              </header>

              <form className="auth-form" onSubmit={handleSignupSubmit}>
                <Field name="signup-name" className="gp-field">
                  <FieldLabel className="gp-label">Nome</FieldLabel>
                  <Input
                    type="text"
                    className="gp-input"
                    placeholder="voce"
                    value={signupName}
                    onValueChange={setSignupName}
                  />
                </Field>

                <Field name="signup-email" className="gp-field">
                  <FieldLabel className="gp-label">E-mail</FieldLabel>
                  <Input
                    type="email"
                    className="gp-input"
                    placeholder="voce@exemplo.com"
                    value={signupEmail}
                    onValueChange={setSignupEmail}
                  />
                </Field>

                <Field name="signup-password" className="gp-field">
                  <FieldLabel className="gp-label">Senha</FieldLabel>
                  <PasswordInput
                    className="gp-password-wrap"
                    autoComplete="new-password"
                    value={signupPassword}
                    onValueChange={(val) => {
                      setSignupPassword(val)
                      setSignupError("")
                    }}
                  >
                    <PasswordInputControl
                      className="gp-input gp-password-control"
                      placeholder="Digite sua senha"
                    />
                    <PasswordInputToggle
                      className="gp-password-toggle"
                      aria-label="Mostrar ou ocultar senha"
                    >
                      {(state) =>
                        state.visible ? (
                          <EyeOff size={16} aria-hidden="true" />
                        ) : (
                          <Eye size={16} aria-hidden="true" />
                        )
                      }
                    </PasswordInputToggle>
                  </PasswordInput>
                  <FieldDescription className="gp-field-hint">
                    Use pelo menos 8 caracteres, com letras e números.
                  </FieldDescription>
                </Field>

                <Field
                  name="signup-confirm"
                  className="gp-field"
                  invalid={signupError ? true : undefined}
                >
                  <FieldLabel className="gp-label">Repetir senha</FieldLabel>
                  <PasswordInput
                    className="gp-password-wrap"
                    autoComplete="new-password"
                    value={signupConfirm}
                    onValueChange={(val) => {
                      setSignupConfirm(val)
                      setSignupError("")
                    }}
                  >
                    <PasswordInputControl
                      className="gp-input gp-password-control"
                      placeholder="Digite sua senha"
                    />
                    <PasswordInputToggle
                      className="gp-password-toggle"
                      aria-label="Mostrar ou ocultar confirmação de senha"
                    >
                      {(state) =>
                        state.visible ? (
                          <EyeOff size={16} aria-hidden="true" />
                        ) : (
                          <Eye size={16} aria-hidden="true" />
                        )
                      }
                    </PasswordInputToggle>
                  </PasswordInput>
                  {signupError ? (
                    <FieldError className="gp-field-error">
                      {signupError}
                    </FieldError>
                  ) : (
                    <FieldDescription className="gp-field-hint">
                      Digite a mesma senha para confirmar.
                    </FieldDescription>
                  )}
                </Field>

                <Button type="submit" className="gp-btn-primary">
                  Criar conta
                </Button>
              </form>

              <div className="auth-back-row">
                <button
                  type="button"
                  className="gp-link-btn"
                  onClick={() => setScreen("login")}
                >
                  Voltar para o login
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      <aside className="auth-art-panel" aria-label="Ilustração do campus universitário">
        <HalftoneArtwork
          variant="campus"
          className="auth-art-canvas"
          ariaLabel="Vista aérea estilizada em halftone do campus universitário"
        />
      </aside>
    </div>
  )
}
