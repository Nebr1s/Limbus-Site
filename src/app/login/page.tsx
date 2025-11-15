"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface PasswordStrength {
  score: number; // 0-4
  feedback: string[];
  isValid: boolean;
}

function checkPasswordStrength(password: string): PasswordStrength {
  const feedback: string[] = [];
  let score = 0;

  if (password.length >= 8) {
    score++;
  } else {
    feedback.push("At least 8 characters");
  }

  if (/[a-z]/.test(password)) {
    score++;
  } else {
    feedback.push("At least one lowercase letter");
  }

  if (/[A-Z]/.test(password)) {
    score++;
  } else {
    feedback.push("At least one uppercase letter");
  }

  if (/[0-9]/.test(password)) {
    score++;
  } else {
    feedback.push("At least one number");
  }

  if (/[^a-zA-Z0-9]/.test(password)) {
    score++;
  } else {
    feedback.push("At least one special character");
  }

  return {
    score,
    feedback: feedback.length > 0 ? feedback : ["Strong password!"],
    isValid: score >= 4, // Require at least 4 out of 5 criteria
  };
}

export default function LoginPage() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState<PasswordStrength | null>(null);

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (!isLogin && value.length > 0) {
      setPasswordStrength(checkPasswordStrength(value));
    } else {
      setPasswordStrength(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        // Login
        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password }),
        });

        const data = await response.json();

        if (!response.ok) {
          setError(data.error || "Login failed");
          setLoading(false);
          return;
        }

        // Store user info
        if (data.user) {
          localStorage.setItem("user", JSON.stringify(data.user));
        }

        // Redirect to teams page
        router.push("/teams");
      } else {
        // Register
        if (password !== confirmPassword) {
          setError("Passwords do not match");
          setLoading(false);
          return;
        }

        if (!passwordStrength?.isValid) {
          setError("Password does not meet strength requirements");
          setLoading(false);
          return;
        }

        const response = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, email, password }),
        });

        const data = await response.json();

        if (!response.ok) {
          setError(data.error || "Registration failed");
          setLoading(false);
          return;
        }

        // Auto-login after registration
        const loginResponse = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password }),
        });

        const loginData = await loginResponse.json();

        if (loginResponse.ok && loginData.user) {
          localStorage.setItem("user", JSON.stringify(loginData.user));
          router.push("/teams");
        } else {
          setError("Account created but login failed. Please try logging in.");
        }
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-start justify-center p-4 pt-8 md:pt-12">
      <div className={`limbus-card p-6 md:p-8 w-full ${isLogin ? 'max-w-md' : 'max-w-2xl'}`}>
        <div className="text-center mb-4 md:mb-6">
          <h1 className={`font-bold text-ripe-lemon mb-1 md:mb-2 ${isLogin ? 'text-3xl' : 'text-2xl md:text-3xl'}`}>
            {isLogin ? "Login" : "Create Account"}
          </h1>
          <p className="text-sm md:text-base text-gray-400">
            {isLogin
              ? "Sign in to save and manage your teams"
              : "Create an account to get started"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className={isLogin ? "space-y-3 md:space-y-4" : "space-y-2"}>
          {!isLogin ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="w-full p-2 bg-gray-700 border-2 border-gray-600 rounded-lg text-white text-sm focus:border-ripe-lemon focus:outline-none"
                  placeholder="Enter your username"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-300 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full p-2 bg-gray-700 border-2 border-gray-600 rounded-lg text-white text-sm focus:border-ripe-lemon focus:outline-none"
                  placeholder="Enter your email"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="block text-xs md:text-sm font-semibold text-gray-300 mb-1 md:mb-2">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full p-2 md:p-3 bg-gray-700 border-2 border-gray-600 rounded-lg text-white text-sm md:text-base focus:border-ripe-lemon focus:outline-none"
                placeholder="Enter your username"
              />
            </div>
          )}

          <div>
            <label className={`block font-semibold text-gray-300 ${isLogin ? 'text-xs md:text-sm mb-1 md:mb-2' : 'text-xs mb-1'}`}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => handlePasswordChange(e.target.value)}
              required
              className={`w-full bg-gray-700 border-2 border-gray-600 rounded-lg text-white focus:border-ripe-lemon focus:outline-none ${
                isLogin 
                  ? 'p-2 md:p-3 text-sm md:text-base' 
                  : 'p-2 text-sm'
              }`}
              placeholder="Enter your password"
            />
            {!isLogin && passwordStrength && (
              <div className="mt-1">
                <div className="flex gap-1 mb-1">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <div
                      key={level}
                      className={`h-1 flex-1 rounded ${
                        level <= passwordStrength.score
                          ? level <= 2
                            ? "bg-red-500"
                            : level <= 3
                            ? "bg-yellow-500"
                            : "bg-green-500"
                          : "bg-gray-600"
                      }`}
                    />
                  ))}
                </div>
                <div className="text-xs text-gray-400">
                  {passwordStrength.feedback.slice(0, 1).map((msg, idx) => (
                    <div key={idx}>{msg}</div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {!isLogin && (
            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1">
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full p-2 bg-gray-700 border-2 border-gray-600 rounded-lg text-white text-sm focus:border-ripe-lemon focus:outline-none"
                placeholder="Confirm your password"
              />
              {confirmPassword && password !== confirmPassword && (
                <p className="text-red-400 text-xs mt-1">Passwords do not match</p>
              )}
            </div>
          )}

          {error && (
            <div className="bg-red-600/20 border-2 border-red-600 rounded-lg p-2 text-red-400 text-xs">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || (!isLogin && !passwordStrength?.isValid)}
            className="w-full limbus-button disabled:opacity-50 disabled:cursor-not-allowed py-2 text-sm md:text-base"
          >
            {loading ? "Loading..." : isLogin ? "Login" : "Create Account"}
          </button>
        </form>

        <div className="mt-4 md:mt-6 text-center">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
              setPassword("");
              setConfirmPassword("");
              setPasswordStrength(null);
            }}
            className="text-ripe-lemon hover:text-white transition-colors"
          >
            {isLogin
              ? "Don't have an account? Sign up"
              : "Already have an account? Sign in"}
          </button>
        </div>

        <div className="mt-3 md:mt-4 text-center">
          <Link
            href="/"
            className="text-gray-400 hover:text-white transition-colors text-xs md:text-sm"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

