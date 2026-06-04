import React from 'react';

const Skeleton = ({ className, variant = "text" }) => {
    const baseClasses = "animate-shimmer bg-slate-200";

    let variantClasses = "";
    switch (variant) {
        case "circle":
            variantClasses = "rounded-full";
            break;
        case "rectangle":
            variantClasses = "rounded-md";
            break;
        default: // text
            variantClasses = "rounded";
            break;
    }

    return (
        <div className={`${baseClasses} ${variantClasses} ${className}`}></div>
    );
};

export default Skeleton;
