import { getInitials } from "../utils/format.js";

function Avatar({name}) {
    return (
        <div className="avatar">
            {getInitials(name)}
        </div>
    );
}

export default Avatar;