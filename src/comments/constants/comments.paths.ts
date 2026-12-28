export const COMMENTS_PATH = '/comments'

export const COMMENTS_ROUTES = {
    ROOT: '',
    BY_COMMENT_ID: '/:commentId',
    BY_ID: '/:id',
    COMMENT_ID_LIKE_STATUS:'/commentId/like-status'
} as const