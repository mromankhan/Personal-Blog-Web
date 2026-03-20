"use client";
import { UseAuthStore } from "@/store/useAuthStore";
import { useRouter } from "next/navigation";
import React, { useEffect } from "react";

type CreateBlogProtectedType = {
    children: React.ReactNode;
}


const CreateBlogProtected = ({ children }: CreateBlogProtectedType) => {

    const router = useRouter();
    const { user, loading } = UseAuthStore((state) => state);
    const ADMIN_EMAIL = process.env.NEXT_PUBLIC_ADMIN_EMAIL
    const ADMIN_ID = process.env.NEXT_PUBLIC_ADMIN_ID

    useEffect(() => {
        if (loading) return; // wait for auth to resolve before redirecting
        if (user?.email !== ADMIN_EMAIL || user?.uid !== ADMIN_ID) {
            router.push("/");
        }
    }, [user, loading, router, ADMIN_EMAIL, ADMIN_ID]);

    return <>{children}</>
}

export default CreateBlogProtected