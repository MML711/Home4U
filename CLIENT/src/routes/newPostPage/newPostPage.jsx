import { useNavigate } from "react-router-dom";
import apiRequest from "../../lib/apiRequest";
import ListingForm from "../../components/listingForm/ListingForm";

function NewPostPage() {
    const navigate = useNavigate();

    const createListing = async (listing) => {
        const res = await apiRequest.post("/posts", listing);
        navigate("/" + res.data.id);
    };

    return <ListingForm title="Post a listing" submitLabel="Post listing" onSubmit={createListing} />;
}

export default NewPostPage;
