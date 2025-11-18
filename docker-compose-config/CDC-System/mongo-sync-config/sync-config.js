/* eslint-disable */

/**
 * MongoDB Sync Configuration
 * Two-phase system: POPULATE and PROPAGATE
 */

module.exports = function(syncManager) {
    
    // ============================================
    // PHASE 1: POPULATE (Enrich on insert/update)
    // ============================================
    
    /**
     * When a job is inserted/updated with user_id,
     * replace user_id with full user object
     * 
     * Before: { id: 1, user_id: 5, status: "PENDING" }
     * After:  { id: 1, user: { id: 5, name: "John", email: "..." }, status: "PENDING" }
     */
    syncManager.populate({
        collection: 'projects',              // Collection to enrich
        localField: 'user_id',           // Field with the reference
        from: 'users',                   // Collection to lookup from
        foreignField: '_id',              // Match users.id
        as: 'user',                      // New field name
        removeLocalField: true,          // Remove user_id after populating
        fields: {                        // Fields to include from users
            '_id': '_id',
            'username': 'username',
            'email': 'email'
        }
    });

    // ============================================
    // PHASE 2: PROPAGATE (Sync on update)
    // ============================================
    
    /**
     * When a user is updated,
     * propagate changes to all jobs that have that user embedded
     * 
     * User changes: { id: 5, name: "JOHN DOE", email: "new@email.com" }
     * Updates all jobs where user.id = 5
     */
    syncManager.propagate({
        source: {
            collection: 'users',
            matchField: '_id',            // Match by users.id
            fields: {                    // Fields to propagate
                '_id': '_id',
                'username': 'username',
                'email': 'email'
            }
        },
        target: {
            collection: 'projects',
            matchField: 'user._id',       // Match jobs where user.id = users.id
            embedPath: 'user'            // Update only the 'user' object
        }
    });

    // ============================================
    // MORE EXAMPLES
    // ============================================

    // Example: Orders with customer info
    // syncManager.populate({
    //     collection: 'orders',
    //     localField: 'customer_id',
    //     from: 'customers',
    //     foreignField: 'id',
    //     as: 'customer',
    //     removeLocalField: true,
    //     fields: { 'id': 'id', 'name': 'name', 'email': 'email' }
    // });
    // 
    // syncManager.propagate({
    //     source: { 
    //         collection: 'customers', 
    //         matchField: 'id', 
    //         fields: { 'id': 'id', 'name': 'name', 'email': 'email' } 
    //     },
    //     target: { 
    //         collection: 'orders', 
    //         matchField: 'customer.id', 
    //         embedPath: 'customer' 
    //     }
    // });

    // Example: Products with category (keep product_id)
    // syncManager.populate({
    //     collection: 'products',
    //     localField: 'category_id',
    //     from: 'categories',
    //     foreignField: 'id',
    //     as: 'category',
    //     removeLocalField: false,      // Keep category_id
    //     fields: { 'id': 'id', 'name': 'name' }
    // });
    // 
    // syncManager.propagate({
    //     source: { 
    //         collection: 'categories', 
    //         matchField: 'id', 
    //         fields: { 'id': 'id', 'name': 'name' } 
    //     },
    //     target: { 
    //         collection: 'products', 
    //         matchField: 'category.id', 
    //         embedPath: 'category' 
    //     }
    // });

    // Example: Multiple references in one document
    // syncManager.populate({
    //     collection: 'orders',
    //     localField: 'customer_id',
    //     from: 'customers',
    //     foreignField: 'id',
    //     as: 'customer',
    //     removeLocalField: true,
    //     fields: { 'id': 'id', 'name': 'name' }
    // });
    // 
    // syncManager.populate({
    //     collection: 'orders',
    //     localField: 'product_id',
    //     from: 'products',
    //     foreignField: 'id',
    //     as: 'product',
    //     removeLocalField: true,
    //     fields: { 'id': 'id', 'name': 'name', 'price': 'price' }
    // });
    // 
    // syncManager.propagate({
    //     source: { collection: 'customers', matchField: 'id', fields: { 'id': 'id', 'name': 'name' } },
    //     target: { collection: 'orders', matchField: 'customer.id', embedPath: 'customer' }
    // });
    // 
    // syncManager.propagate({
    //     source: { collection: 'products', matchField: 'id', fields: { 'id': 'id', 'name': 'name', 'price': 'price' } },
    //     target: { collection: 'orders', matchField: 'product.id', embedPath: 'product' }
    // });

    // Example: Nested structures
    // syncManager.populate({
    //     collection: 'jobs',
    //     localField: 'user_id',
    //     from: 'users',
    //     foreignField: 'id',
    //     as: 'metadata.user',          // Nested destination
    //     removeLocalField: true,
    //     fields: { 'id': 'id', 'name': 'name' }
    // });
    // 
    // syncManager.propagate({
    //     source: { collection: 'users', matchField: 'id', fields: { 'id': 'id', 'name': 'name' } },
    //     target: { collection: 'jobs', matchField: 'metadata.user.id', embedPath: 'metadata.user' }
    // });

    // Example: With filter (only populate active users)
    // syncManager.populate({
    //     collection: 'jobs',
    //     localField: 'user_id',
    //     from: 'users',
    //     foreignField: 'id',
    //     as: 'user',
    //     removeLocalField: true,
    //     fields: { 'id': 'id', 'name': 'name', 'email': 'email' },
    //     filter: (change, document) => {
    //         // Only populate if user_id is present and not null
    //         return document.user_id != null;
    //     }
    // });

    // Example: With transformation
    // syncManager.propagate({
    //     source: { 
    //         collection: 'users', 
    //         matchField: 'id', 
    //         fields: { 'firstName': 'firstName', 'lastName': 'lastName', 'email': 'email' } 
    //     },
    //     target: { 
    //         collection: 'jobs', 
    //         matchField: 'user.id', 
    //         embedPath: 'user' 
    //     },
    //     transform: (data, fullDocument) => {
    //         return {
    //             ...data,
    //             fullName: `${data.firstName} ${data.lastName}`,
    //             email: data.email.toLowerCase()
    //         };
    //     }
    // });

    console.log('[CONFIG] Loaded sync configuration (populate + propagate)');
};