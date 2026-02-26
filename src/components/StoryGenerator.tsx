import axios, { type AxiosResponse } from "axios";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ThemeInput from "./ThemeInput";
import LoadingStatus from "./LoadingStatus";
import API_BASE_URL from "../utils/api_base_url";

const StoryGenerator = () => {
    const navigate = useNavigate();
    const [theme, setTheme] = useState<string>("");
    const [jobId, setJobId] = useState<string | null>(null);
    const [jobStatus, setJobStatus] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(false);

    useEffect(() => {
        let pollInterval: number;

        if (jobId && jobStatus === "processing") {
            pollInterval = setInterval(() => {
                pollJobStatus(jobId);
            }, 5000);
        }
        return () => {
            if (pollInterval) {
                clearInterval(pollInterval);
            }
        };
    }, [jobId, jobStatus]);

    const fetchStory: (arg: string) => Promise<any> = async (storyId: string) => {
        try {
            setLoading(false);
            setJobStatus("Completed");
            navigate(`/story/${storyId}`);
        } catch (error: unknown) {
            if (error instanceof Error) {
                setError(`Failed to load the story: ${error.message}`);
                setLoading(false);
            }
        }
    };

    const pollJobStatus: (jobId: string) => Promise<any> = async (jobId: string) => {
        try {
            const response: AxiosResponse<any> = await axios.get(`${API_BASE_URL}/jobs/${jobId}`);
            const { status, story_id, error: jobError } = response.data;
            setJobStatus(status);
            if (story_id && status === "completed") {
                fetchStory(story_id);
            } else if (status === "failed" || jobError) {
                setError(jobError || "Failed to generate a story");
                setLoading(false);
            }
        } catch (error: unknown) {
            if (error instanceof axios.AxiosError && error.response?.status !== 404) {
                setError(`Failed to check story status: ${error.message}`);
                setLoading(false);
            }
        }
    };

    const generateStory: (arg: string) => Promise<any> = async (theme: string) => {
        setLoading(true);
        setError(null);
        setTheme(theme);
        try {
            const response = await axios.post(`${API_BASE_URL}/stories/create`, { theme });
            const { job_id, status } = response.data;
            setJobId(job_id);
            setJobStatus(status);

            pollJobStatus(job_id);
        } catch (error: unknown) {
            if (error instanceof axios.AxiosError) {
                setLoading(false);
                setError(`Failed to generate story: ${error.message}`);
            }
        }
    };

    const reset: () => void = () => {
        setJobId(null);
        setJobStatus(null);
        setError(null);
        setLoading(false);
        setTheme("");
    };
    return (
        <div className="story-generator">
            {error && (
                <div className="error-message">
                    <p>{error}</p>
                    <button onClick={reset}>Try again</button>
                </div>
            )}
            {!jobId && !error && !loading && <ThemeInput onSubmit={generateStory} />}
            {loading && <LoadingStatus theme={theme} />}
        </div>
    );
};

export default StoryGenerator;
