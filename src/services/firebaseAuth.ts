import { getAuth } from "firebase/auth";

import { firebaseApp } from "@/services/firebaseApp";

export const auth = getAuth(firebaseApp);
