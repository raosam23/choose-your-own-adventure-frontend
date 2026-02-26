import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import LoadingStatus from "./LoadingStatus";
import StoryGame from "./StoryGame";
import API_BASE_URL from "../utils/api_base_url";

const StoryLoader = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [story, setStory] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        loadStory(id!);
    }, [id]);

    const loadStory = async (storyId: string) => {
        setLoading(true);
        setError(null);
        try {
            const response = await axios.get(`${API_BASE_URL}/stories/${storyId}/complete`);
            setStory(response.data);
        } catch (error: unknown) {
            if (axios.isAxiosError(error) && error.response?.status === 404) {
                setError("Story not found");
            } else {
                setError("Failed to load the story. Please try again later.");
            }
        } finally {
            setLoading(false);
        }
    };
    const createNewStory: () => void = () => {
        navigate("/");
    };
    if (loading) {
        return <LoadingStatus theme={story || "your"} />;
    }
    if (error) {
        return (
            <div className="story-loader">
                <div className="error-message">
                    <h2>Story Not Found</h2>
                    <p>{error}</p>
                    <button onClick={createNewStory}>Go to story generator</button>
                </div>
            </div>
        );
    }
    if (story) {
        return (
            <div className="story-loader">
                <StoryGame story={story} onNewStory={createNewStory} />
            </div>
        );
    }
    return <div>StoryLoader</div>;
};

export default StoryLoader;
