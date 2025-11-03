import { validateRequiredFields } from "../helper/validationHelper.js";
import admin from "firebase-admin";

const firestore = admin.firestore();
// Create a new contact message
export const createContactController = async (req, res) => {
  try {
    const { name, email, address, message } = req.body;

    // Validate required fields
    const validationError = validateRequiredFields(req.body, [
      "name",
      "email",
      "message",
    ]);
    if (validationError) {
      return res.status(400).send(validationError);
    }

    // Create new contact message data
    const newContact = {
      name,
      email,
      address: address || "",
      message,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    // Save new contact message to Firestore
    await firestore.collection("contacts").add(newContact);

    res.status(201).send({
      success: true,
      message: "Contact message submitted successfully",
      contact: newContact,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error submitting contact message",
      error: error.message,
    });
  }
};

// Get all contact messages
export const getAllContactsController = async (req, res) => {
  try {
    const userId = req.user.uid;
    if (!userId) {
      return res.status(400).send({
        success: false,
        message: "Unauthorized Access",
      });
    }
    const contactsRef = firestore.collection("contacts");
    const contactsSnapshot = await contactsRef.get();

    const contacts = contactsSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    res.status(200).send({
      success: true,
      contacts,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error retrieving contact messages",
      error: error.message,
    });
  }
};

// Delete a contact message by ID
export const deleteContactController = async (req, res) => {
  try {
    const userId = req.user.uid;
    if (!userId) {
      return res.status(400).send({
        success: false,
        message: "Unauthorized Access",
      });
    }
    const { contactId } = req.params;

    // Get the contact message by ID
    const contactRef = firestore.collection("contacts").doc(contactId);
    const contactDoc = await contactRef.get();

    if (!contactDoc.exists) {
      return res.status(404).send({
        success: false,
        message: "Contact message not found",
      });
    }

    // Delete the contact message
    await contactRef.delete();

    res.status(200).send({
      success: true,
      message: "Contact message deleted successfully",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).send({
      success: false,
      message: "Error deleting contact message",
      error: error.message,
    });
  }
};
