export function PostSkeleton() {
    return (
        <div className="bg-white rounded-[32px] p-5 mx-6 mb-6 shadow-sm border border-gray-50 animate-pulse">
            <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gray-200 rounded-full shrink-0"></div>
                <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
                    <div className="h-3 bg-gray-100 rounded w-1/4"></div>
                </div>
            </div>
            <div className="h-16 bg-gray-100 rounded-2xl w-full mt-4"></div>
            <div className="flex gap-6 mt-4 pt-3 border-t border-gray-50">
                <div className="bg-gray-200 rounded-full h-6 w-16"></div>
                <div className="bg-gray-200 rounded-full h-6 w-16"></div>
                <div className="bg-gray-200 rounded-full h-6 w-16 ml-auto"></div>
            </div>
        </div>
    );
}

export function UserCardSkeleton() {
    return (
        <div className="bg-white rounded-[32px] p-5 mx-6 mb-6 shadow-sm border border-gray-50 animate-pulse">
            <div className="h-32 rounded-[24px] bg-gray-100 mb-5 w-full"></div>
            <div>
                <div className="flex items-center justify-between mb-2">
                    <div className="h-6 bg-gray-200 rounded w-1/2"></div>
                </div>
                <div className="mt-3">
                    <div className="h-3 bg-gray-100 rounded w-16 mb-2"></div>
                    <div className="flex flex-wrap gap-2">
                        <div className="bg-gray-200 rounded-full h-6 w-20"></div>
                        <div className="bg-gray-200 rounded-full h-6 w-24"></div>
                        <div className="bg-gray-200 rounded-full h-6 w-16"></div>
                    </div>
                </div>
            </div>
            <div className="flex gap-2 mt-5 border-t border-gray-50 pt-4">
                <div className="h-[52px] bg-gray-200 rounded-[20px] w-full"></div>
            </div>
        </div>
    );
}
