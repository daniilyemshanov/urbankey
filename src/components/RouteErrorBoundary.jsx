import { Component } from "react";
import { isChunkLoadError, tryReloadForStaleChunk } from "../utils/lazyWithRetry";

class RouteErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, chunkError: false };
    }

    static getDerivedStateFromError(error) {
        return {
            hasError: true,
            chunkError: isChunkLoadError(error),
        };
    }

    componentDidCatch(error) {
        if (isChunkLoadError(error)) {
            tryReloadForStaleChunk();
        }
    }

    render() {
        if (!this.state.hasError) {
            return this.props.children;
        }

        return (
            <div
                style={{
                    minHeight: "60vh",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "16px",
                    padding: "40px 20px",
                    textAlign: "center",
                    color: "var(--white)",
                }}
            >
                <h2 style={{ fontSize: "24px", fontWeight: 700, margin: 0 }}>
                    {this.state.chunkError
                        ? "Доступна обновлённая версия сайта"
                        : "Не удалось загрузить страницу"}
                </h2>
                <p style={{ maxWidth: "440px", margin: 0, color: "var(--gray)", lineHeight: 1.55 }}>
                    Обновите страницу, чтобы загрузить актуальные файлы приложения.
                </p>
                <button
                    type="button"
                    onClick={() => window.location.reload()}
                    style={{
                        padding: "12px 24px",
                        borderRadius: "12px",
                        border: "none",
                        background: "var(--violet)",
                        color: "#ffffff",
                        fontSize: "15px",
                        fontWeight: 600,
                        cursor: "pointer",
                    }}
                >
                    Обновить страницу
                </button>
            </div>
        );
    }
}

export default RouteErrorBoundary;
