import React, { useState, useEffect, useContext } from "react";
import { Button } from "react-bootstrap/";
import Select from "react-select";
import _ from "lodash";
import API from "../API";
import { useNavigate, useLocation } from "react-router-dom";
import MessageContext from "../messageCtx";

function IssueReviewTable(props) {
  const navigate = useNavigate();
  const location = useLocation();
  const film = location.state?.[0]?.film;
  const filmManager = props.filmManager;
  const { handleErrors } = useContext(MessageContext); // ✅ Use context here

  const [invitations, setInvitations] = useState([]);
  const [assignedReviewers, setAssignedReviewers] = useState([]);

  useEffect(() => {
    props.getUsers(filmManager);

    if (film) {
      API.getFilmReviews(film.id)
        .then((reviews) => {
          setAssignedReviewers(reviews.map((r) => r.reviewerId));
        })
        .catch(handleErrors);
    }
  }, [film, filmManager]);

  const usersOptions = _.map(props.users, (user) => ({
    value: user.userId,
    label: user.userName,
  }));

  const handleUsersDropdown = (selectedOptions) => {
    const newInvitations = selectedOptions.map((opt) => ({
      reviewerId: opt.value,
      filmId: film.id,
    }));
    setInvitations(newInvitations);
  };

  const assignUsers = async () => {
    const newReviewerIds = invitations.map((inv) => inv.reviewerId);
    const duplicates = newReviewerIds.filter((id) =>
      assignedReviewers.includes(id)
    );

    if (duplicates.length > 0) {
      alert(
        "❌ One or more selected users already have a review for this film."
      );
      return;
    }

    try {
      await API.issueReview(props.film, invitations);
      navigate("/public/to_review");
    } catch (e) {
      props.setIssueMessage(
        e.errors[0]?.msg || "An error occurred while issuing the review."
      );
    }
  };

  return (
    <div>
      <p>Select the users to invite for review:</p>
      <Select options={usersOptions} isMulti onChange={handleUsersDropdown} />
      <p></p>
      <Button
        onClick={assignUsers}
        variant="outline-primary"
        size="lg"
        className="fixed-right"
      >
        Issue Review
      </Button>
    </div>
  );
}

export default IssueReviewTable;
