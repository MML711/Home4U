import "../errorPage/errorPage.scss";
import { useContext } from "react";
import { Link, useLoaderData, useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";
import apiRequest from "../../lib/apiRequest";
import { useNoticeStore } from "../../lib/noticeStore";
import ListingForm from "../../components/listingForm/ListingForm";
import { AuthContext } from "../../context/AuthContext";

// Your own listing in the listing form, filled in. The API checks the owner
// again; this page just doesn't offer someone else's listing.
function EditPostPage() {
  const post = useLoaderData();
  const { currentUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const showNotice = useNoticeStore((state) => state.show);

  if (post.userId !== currentUser.id) return <NotYours id={post.id} />;

  // The listing then takes this page's place, so Back doesn't reopen the form.
  const saveChanges = async (listing) => {
    await apiRequest.put("/posts/" + post.id, listing);
    showNotice("Your changes are saved.");
    navigate("/" + post.id, { replace: true });
  };

  return (
    <ListingForm
      key={post.id}
      title="Edit listing"
      submitLabel="Save changes"
      listing={post}
      onSubmit={saveChanges}
      cancelTo={"/" + post.id}
    />
  );
}

function NotYours({ id }) {
  return (
    <div className="errorPage">
      <span className="icon">
        <Lock size={28} />
      </span>
      <h1>This isn&apos;t your listing</h1>
      <p>Only the person who posted a listing can change it.</p>
      <div className="actions">
        <Link to={"/" + id} className="primary">Back to the listing</Link>
        <Link to="/profile">Your listings</Link>
      </div>
    </div>
  );
}

export default EditPostPage;
