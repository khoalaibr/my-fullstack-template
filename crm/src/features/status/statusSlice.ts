import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { api } from '../../services/api'


type State = { api?: boolean; db?: boolean; cache?: boolean; loading: boolean; error?: string }
const initialState: State = { loading: false }


export const checkStatus = createAsyncThunk('status/check', async () => {
    const base = '/api/v1'
    const [apiRes, dbRes, cacheRes] = await Promise.all([
        api.get(`${base}/health`),
        api.get(`${base}/db/health`),
        api.get(`${base}/cache/health`),
    ])
    return {
        api: apiRes.data?.status === 'ok',
        db: dbRes.data?.db === 'ok',
        cache: cacheRes.data?.redis === 'ok',
    }
})


const slice = createSlice({
    name: 'status',
    initialState,
    reducers: {},
    extraReducers: (b) => {
        b.addCase(checkStatus.pending, (s) => { s.loading = true; s.error = undefined })
        .addCase(checkStatus.fulfilled, (s, a) => { s.loading = false; s.api = a.payload.api; s.db = a.payload.db; s.cache = a.payload.cache })
        .addCase(checkStatus.rejected, (s, a) => { s.loading = false; s.error = a.error.message })
    },
})


export default slice.reducer