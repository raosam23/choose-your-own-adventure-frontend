import { useState } from "react";

const ThemeInput = ({ onSubmit }: { onSubmit: (theme: string) => void }) => {
    const [theme, setTheme] = useState("");
    const [error, setError] = useState("");

    const handleSubmit = (event: React.SyntheticEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (theme.trim() === "") {
            setError("Theme cannot be empty");
            return;
        }
        onSubmit(theme);
    };
    return (
        <div className="theme-input-container">
            <h2>Generate your adventure</h2>
            <p>Enter a theme for your interactive story</p>
            <form action="" method="post" onSubmit={handleSubmit}>
                <div className="input-group">
                    <input
                        type="text"
                        value={theme}
                        onChange={(event: React.ChangeEvent<HTMLInputElement>) => setTheme(event.target.value)}
                        placeholder="Enter a theme (e.g., pirates, space, medieval...)"
                        className={error ? "error" : ""}
                    />
                    {error && <p className="error-text">{error}</p>}
                </div>
                <button type="submit" className="generate-btn">
                    Generate Story
                </button>
            </form>
        </div>
    );
};

export default ThemeInput;
