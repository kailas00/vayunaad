import uuid
from copy import deepcopy
from typing import Dict, Any, List, Optional, Union


class InMemoryCursor:
    def __init__(self, docs: List[Dict[str, Any]]):
        self._docs = docs
        self._limit_n: Optional[int] = None

    def sort(self, field: Union[str, List[tuple]], direction: int = 1):
        if isinstance(field, list):
            for f, d in reversed(field):
                self._docs.sort(key=lambda x: str(x.get(f, "")), reverse=(d == -1))
        else:
            self._docs.sort(key=lambda x: str(x.get(field, "")), reverse=(direction == -1))
        return self

    def limit(self, n: int):
        self._limit_n = n
        return self

    async def to_list(self, length: Optional[int] = None) -> List[Dict[str, Any]]:
        docs = self._docs
        if self._limit_n is not None:
            docs = docs[:self._limit_n]
        if length is not None:
            docs = docs[:length]
        return docs


class InMemoryCollection:
    def __init__(self, name: str = "collection"):
        self.name = name
        self._docs: List[Dict[str, Any]] = []

    def _match(self, doc: Dict[str, Any], filt: Dict[str, Any]) -> bool:
        """Evaluate document match against standard MongoDB query operators."""
        for k, v in filt.items():
            if k == "_id":
                doc_id = str(doc.get("_id", doc.get("id", "")))
                if doc_id != str(v):
                    return False
                continue
            if isinstance(v, dict):
                doc_val = doc.get(k)
                for op, operand in v.items():
                    if op == "$gte":
                        if not (doc_val is not None and doc_val >= operand):
                            return False
                    elif op == "$lte":
                        if not (doc_val is not None and doc_val <= operand):
                            return False
                    elif op == "$gt":
                        if not (doc_val is not None and doc_val > operand):
                            return False
                    elif op == "$lt":
                        if not (doc_val is not None and doc_val < operand):
                            return False
                    elif op == "$in":
                        if doc_val not in operand:
                            return False
                    elif op == "$nin":
                        if doc_val in operand:
                            return False
                    elif op == "$ne":
                        if doc_val == operand:
                            return False
            else:
                if doc.get(k) != v:
                    return False
        return True

    def _apply_update(self, doc: Dict[str, Any], update: Dict[str, Any]):
        for op, fields in update.items():
            if op == "$set":
                for k, v in fields.items():
                    doc[k] = v
            elif op == "$addToSet":
                for k, v in fields.items():
                    lst = doc.setdefault(k, [])
                    if v not in lst:
                        lst.append(v)
            elif op == "$pull":
                for k, v in fields.items():
                    lst = doc.get(k, [])
                    doc[k] = [x for x in lst if x != v]

    async def insert_one(self, doc: Dict[str, Any]):
        d = deepcopy(doc)
        if "_id" not in d and "id" not in d:
            d["_id"] = str(uuid.uuid4())
            d["id"] = d["_id"]
        elif "_id" not in d:
            d["_id"] = d["id"]
        elif "id" not in d:
            d["id"] = str(d["_id"])
        self._docs.append(d)

        class InsertResult:
            def __init__(self, inserted_id):
                self.inserted_id = inserted_id
        return InsertResult(d.get("_id", d.get("id")))

    async def insert_many(self, docs: List[Dict[str, Any]]):
        for doc in docs:
            await self.insert_one(doc)

    async def find_one(self, filt: Optional[Dict[str, Any]] = None, sort: Optional[List[tuple]] = None) -> Optional[Dict[str, Any]]:
        filt = filt or {}
        candidates = [d for d in self._docs if self._match(d, filt)]
        if sort:
            for field, direction in reversed(sort):
                candidates.sort(key=lambda d: str(d.get(field, "")), reverse=(direction == -1))
        return deepcopy(candidates[0]) if candidates else None

    def find(self, filt: Optional[Dict[str, Any]] = None) -> InMemoryCursor:
        filt = filt or {}
        matching = [deepcopy(d) for d in self._docs if self._match(d, filt)]
        return InMemoryCursor(matching)

    async def update_one(self, filt: Dict[str, Any], update: Union[Dict[str, Any], List[Dict[str, Any]]], upsert: bool = False):
        if isinstance(update, list):
            merged = {}
            for item in update:
                for op, fields in item.items():
                    merged.setdefault(op, {}).update(fields)
            update = merged
        for doc in self._docs:
            if self._match(doc, filt):
                self._apply_update(doc, update)
                return
        if upsert:
            new_doc = deepcopy(filt)
            self._apply_update(new_doc, update)
            await self.insert_one(new_doc)

    async def update_many(self, filt: Dict[str, Any], update: Union[Dict[str, Any], List[Dict[str, Any]]]):
        if isinstance(update, list):
            merged = {}
            for item in update:
                for op, fields in item.items():
                    merged.setdefault(op, {}).update(fields)
            update = merged
        for doc in self._docs:
            if self._match(doc, filt):
                self._apply_update(doc, update)

    async def delete_one(self, filt: Dict[str, Any]):
        for i, doc in enumerate(self._docs):
            if self._match(doc, filt):
                self._docs.pop(i)
                return

    async def delete_many(self, filt: Dict[str, Any]):
        self._docs = [d for d in self._docs if not self._match(d, filt)]

    async def count_documents(self, filt: Optional[Dict[str, Any]] = None) -> int:
        filt = filt or {}
        return sum(1 for d in self._docs if self._match(d, filt))

    async def create_index(self, field: Any, unique: bool = False):
        pass  # No-op for in-memory store
