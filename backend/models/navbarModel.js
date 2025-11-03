const navbar_schema = {
    id: "string",          // Unique identifier for the navbar item
    label: "string",       // Label text for the navbar item
    link: "string",        // URL link for the navbar item
    position: "number",    // Position of the item in the navbar (optional)
    createdAt: "timestamp", // Timestamp of when the item was created
    updatedAt: "timestamp", // Timestamp of when the item was last updated
};

export default navbar_schema;
